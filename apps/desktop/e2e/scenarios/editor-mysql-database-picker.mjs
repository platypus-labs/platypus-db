// The chip of the SQL editor on MySQL and MariaDB opens a searchable list of databases and moves
// only its tab's session: the text and results stay, other tabs stay where they are, a typed
// `USE` updates it (also in a script that fails later), a refused switch says why and keeps the
// old one, an open transaction survives, and a session the server drops reopens in the database
// picked, not in the saved one.
import assert from "node:assert/strict";
import {
  button,
  clearStatus,
  DB,
  editorText,
  gridTsv,
  openEditor,
  runScript,
  runStatement,
  saveConnections,
  setEditor,
  skipUnless,
  visibleTab,
  waitDone,
} from "../editor-helpers.mjs";

export const skip = () => skipUnless("mysql", "mariadb");
export const setup = ({ dir }) => {
  // root may create the databases of the test and sees them.
  const root = (db) => ({ ...db, toml: (id) => db.toml(id).replace('user = "platypus"', 'user = "root"') });
  // A default schema, which a reconnection must not go back to once another database is picked.
  const withSchema = (db) => ({ ...db, toml: (id) => `${db.toml(id)}\n[connections.init]\nschema = "platypus"\n` });
  Object.assign(DB, { mysqlRoot: withSchema(root(DB.mysql)), mariadbRoot: root(DB.mariadb) });
  saveConnections(dir, ["mysqlRoot", "mariadbRoot"]);
};

const chip = `${visibleTab}.querySelector('.db-picker > button')`;
const label = `(${chip}?.textContent ?? '')`;
const items = `[...document.querySelectorAll('.db-picker-item')]`;

/** Opens the list and filters it with `text`. */
async function open(page, text) {
  await page.waitFor(`${chip} && !${chip}.disabled`, 15_000);
  await page.eval(`${chip}.click()`);
  await page.waitFor(`${items}.length > 0`, 15_000);
  await page.type(text);
  await page.waitFor(`${items}.length > 0 && ${items}.every(i => i.textContent.includes(${JSON.stringify(text)}))`, 5000);
}

async function pick(page, name) {
  await open(page, name);
  await page.key("Enter", "Enter", 13);
  await page.waitFor(`!document.querySelector('.db-picker-pop') && ${label}.includes(${JSON.stringify(name)})`, 15_000);
}

/** Where the server says the tab's session is. */
async function where(page, name) {
  await runStatement(page, "SELECT DATABASE() AS here");
  assert.equal((await gridTsv(page)).trim(), `here\n${name}`);
}

export default async function (page) {
  for (const name of [DB.mysql.name, DB.mariadb.name]) {
    await openEditor(page, name);
    await page.waitFor(`${label}.includes('platypus')`, 15_000);
    for (const db of ["qa_pick_a", "qa-pick b", "qa_pick_gone"]) await runStatement(page, `CREATE DATABASE IF NOT EXISTS \`${db}\``);

    // Picked with the keyboard; the text stays. The second name needs quotes.
    await setEditor(page, "SELECT 42 AS kept");
    await pick(page, "qa_pick_a");
    assert.equal(await page.eval(editorText), "SELECT 42 AS kept");
    await where(page, "qa_pick_a");

    // Another tab of the same connection has its own.
    await openEditor(page, name);
    await page.waitFor(`${label}.includes('platypus')`, 15_000);
    await pick(page, "qa-pick b");
    await where(page, "qa-pick b");

    // A typed USE, also in a script whose next statement fails.
    await runStatement(page, "USE platypus");
    await page.waitFor(`${label}.endsWith('platypus')`, 5000);
    await runScript(page, "USE qa_pick_a; SELECT * FROM no_such_table;");
    await page.waitFor(`${label}.includes('qa_pick_a')`, 5000);

    // Escape gives the focus back to the chip.
    await open(page, "qa_pick_gone");
    await page.key("Escape", "Escape", 27);
    await page.waitFor(`!document.querySelector('.db-picker-pop') && document.activeElement === ${chip}`, 5000);

    // A refused switch: the database goes away while the list is open.
    await setEditor(page, "DROP DATABASE qa_pick_gone");
    await open(page, "qa_pick_gone");
    await clearStatus(page);
    await page.eval(`${button("Run")}.click()`);
    await waitDone(page);
    await page.eval(`${items}[0].click()`);
    await page.waitFor(`/unknown database/i.test(document.querySelector('.db-picker-pop [role=alert]')?.textContent ?? '')`, 5000);
    assert.ok((await page.eval(label)).includes("qa_pick_a"), "a refused switch keeps the database");
    await page.key("Escape", "Escape", 27);
    await page.waitFor(`!document.querySelector('.db-picker-pop')`, 5000);
    await where(page, "qa_pick_a");

    // An open transaction is neither committed nor refused.
    await runStatement(page, "CREATE TABLE IF NOT EXISTS qa_pick_a.t (n INT) ENGINE=InnoDB");
    await runScript(page, "START TRANSACTION; INSERT INTO qa_pick_a.t VALUES (7);");
    await pick(page, "platypus");
    await runScript(page, "ROLLBACK; SELECT CONCAT('left ', COUNT(*)) AS n FROM qa_pick_a.t;");
    assert.equal((await gridTsv(page)).trim(), "n\nleft 0");

    // The server drops the idle session: it reopens where it was.
    await pick(page, "qa_pick_a");
    await runStatement(page, "SET SESSION wait_timeout = 1");
    await page.sleep(3500);
    await where(page, "qa_pick_a");
    for (const db of ["qa_pick_a", "qa-pick b"]) await runStatement(page, `DROP DATABASE \`${db}\``);
  }
}

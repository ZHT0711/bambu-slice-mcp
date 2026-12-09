import assert from "node:assert/strict";
import test from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

test("the shipped server lists its documented tools without invoking a slicer", { timeout: 15000 }, async () => {
  const client = new Client({ name: "ci-discovery", version: "1" });
  const transport = new StdioClientTransport({ command: process.execPath, args: ["src/server.js"] });
  try {
    await client.connect(transport);
    assert.equal(client.getServerVersion()?.name, "bambu-slice-mcp");
    const { tools } = await client.listTools();
    const names = new Set(tools.map((tool) => tool.name));
    for (const name of ["detect_slicer", "list_presets", "build_project", "slice_project", "inspect_3mf", "optimize", "flatten_preset"]) {
      assert.ok(names.has(name), `missing advertised tool: ${name}`);
    }
  } finally {
    await client.close();
  }
});

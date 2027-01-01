import nock from "nock";
import { PlaneClient } from "../../../src/client/plane-client";
import { HttpError, PlaneError } from "../../../src/errors";

const BASE = "https://plane.test";
const STORAGE = "https://storage.test";
const PATH = "/api/v1/workspaces/acme/projects/p1/work-items/w1/attachments/";

describe("v1 work item attachment files (offline)", () => {
  const client = new PlaneClient({ baseUrl: BASE, apiKey: "test-key" });
  const { attachments } = client.workItems;

  afterEach(() => nock.cleanAll());

  it("answers the redirect target and never follows it", async () => {
    const storage = nock(STORAGE).get("/file").query(true).reply(200, "bytes");
    nock(BASE)
      .get(`${PATH}a1/`)
      .matchHeader("x-api-key", "test-key")
      .reply(302, undefined, { Location: `${STORAGE}/file?signature=s` });
    expect(await attachments.getDownloadUrl("acme", "p1", "w1", "a1")).toBe(`${STORAGE}/file?signature=s`);
    expect(storage.isDone()).toBe(false);
  });

  it("keeps the Plane key from storage when the deprecated `retrieve` follows the redirect", async () => {
    nock(BASE)
      .get(`${PATH}a1/`)
      .matchHeader("x-api-key", "test-key")
      .reply(302, undefined, { Location: `${STORAGE}/file` });
    const storage = nock(STORAGE, { badheaders: ["x-api-key", "authorization"] })
      .get("/file")
      .reply(200, "bytes");
    await attachments.retrieve("acme", "p1", "w1", "a1");
    expect(storage.isDone()).toBe(true);
  });

  it("raises the API's error for an attachment that was never uploaded", async () => {
    nock(BASE).get(`${PATH}a1/`).reply(400, { error: "The asset is not uploaded." });
    await expect(attachments.getDownloadUrl("acme", "p1", "w1", "a1")).rejects.toMatchObject({
      constructor: HttpError,
      statusCode: 400,
    });
  });

  it("refuses a reply that is not a redirect", async () => {
    nock(BASE).get(`${PATH}a1/`).reply(200, {});
    await expect(attachments.getDownloadUrl("acme", "p1", "w1", "a1")).rejects.toBeInstanceOf(PlaneError);
  });

  it("registers, stores and confirms an upload, keeping the Plane key from storage", async () => {
    nock(BASE)
      .post(PATH, { name: "note.txt", type: "text/plain", size: 2 })
      .reply(200, {
        upload_data: { url: `${STORAGE}/bucket`, fields: { key: "k" } },
        asset_id: "a1",
        attachment: { id: "a1", is_uploaded: false },
      });
    const storage = nock(STORAGE, { badheaders: ["x-api-key"] })
      .post("/bucket", /name="key"[\s\S]*name="file"; filename="note.txt"[\s\S]*hi/)
      .reply(204);
    const confirm = nock(BASE).patch(`${PATH}a1/`, { is_uploaded: true }).reply(204);

    const attachment = await attachments.uploadFromBytes("acme", "p1", "w1", {
      name: "note.txt",
      data: Buffer.from("hi"),
      type: "text/plain",
    });

    expect(attachment).toEqual({ id: "a1", is_uploaded: true });
    expect(storage.isDone() && confirm.isDone()).toBe(true);
  });

  it("does not confirm an upload that storage refused", async () => {
    nock(BASE)
      .post(PATH)
      .reply(200, { upload_data: { url: `${STORAGE}/bucket`, fields: {} }, asset_id: "a1", attachment: { id: "a1" } });
    nock(STORAGE).post("/bucket").reply(403);
    const confirm = nock(BASE).patch(`${PATH}a1/`).reply(204);
    await expect(
      attachments.uploadFromBytes("acme", "p1", "w1", { name: "n", data: Buffer.from("hi") })
    ).rejects.toBeInstanceOf(PlaneError);
    expect(confirm.isDone()).toBe(false);
  });
});

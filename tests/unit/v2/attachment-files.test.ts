import nock from "nock";
import { V2Namespace } from "../../../src/api/v2";
import { Configuration } from "../../../src/Configuration";
import { PlaneError } from "../../../src/errors/PlaneError";

const BASE = "https://api.example.com";
const STORAGE = "https://storage.example.com";
const SIGNED = `${STORAGE}/bucket/a1?X-Amz-Signature=topsecret`;
const { workItems } = new V2Namespace(new Configuration({ baseUrl: BASE, apiKey: "secret" })).workspaces.projects;
const { attachments } = workItems;

const ITEM = "/api/v2/workspaces/acme/projects/ENG/work-items/w1";
const ATTACHMENTS = `${ITEM}/attachments/`;
const IDS = ["acme", "ENG", "w1"] as const;
const FILE = { name: "a.txt", data: Buffer.from("hello"), type: "text/plain" };

/** What the code under test must never send to storage, or put in an error. */
const PLANE_HEADERS = ["x-api-key", "authorization"];

const redirect = (location?: string, status = 302) =>
  nock(BASE)
    .get(`${ATTACHMENTS}a1/download/`)
    .reply(status, "", location === undefined ? {} : { Location: location });

const failure = async (call: Promise<unknown>): Promise<PlaneError> => {
  const error = await call.then(
    () => undefined,
    (reason: unknown) => reason
  );
  expect(error).toBeInstanceOf(PlaneError);
  return error as PlaneError;
};

const everythingIn = (error: Error): string =>
  [error.message, error.stack, JSON.stringify(error), String((error as { cause?: unknown }).cause)].join("\n");

afterEach(() => {
  expect(nock.pendingMocks()).toEqual([]);
  nock.cleanAll();
});

describe("downloading", () => {
  it("answers the signed URL without following it", async () => {
    redirect(SIGNED);
    expect(await attachments.getDownloadUrl(...IDS, "a1")).toBe(SIGNED);
  });

  it("fetches the bytes from storage without a Plane credential", async () => {
    redirect(SIGNED);
    nock(STORAGE, { badheaders: PLANE_HEADERS })
      .get("/bucket/a1")
      .query({ "X-Amz-Signature": "topsecret" })
      .reply(200, Buffer.from([0, 255, 7]), { "Content-Type": "Image/PNG; charset=binary" });

    const file = await attachments.download(...IDS, "a1");

    expect([...file.data]).toEqual([0, 255, 7]);
    expect(file.contentType).toBe("image/png");
  });

  it("fetches an image from the description the same way", async () => {
    nock(BASE).get(`${ITEM}/description-assets/d1/`).reply(302, "", { Location: SIGNED });
    nock(STORAGE).get("/bucket/a1").query(true).reply(200, "img");

    const file = await workItems.downloadDescriptionAsset(...IDS, "d1");
    expect(file.data.toString()).toBe("img");
  });

  it.each([
    ["no Location", undefined],
    ["a relative one", "/bucket/a1"],
    ["another protocol", "file:///etc/passwd"],
    ["credentials in the URL", "https://user:pass@storage.example.com/a1"],
    ["a fragment", `${SIGNED}#x`],
  ])("refuses %s in the redirect", async (_name, location) => {
    redirect(location);
    await failure(attachments.getDownloadUrl(...IDS, "a1"));
  });

  it("refuses an answer that is not the download redirect", async () => {
    redirect(SIGNED, 301);
    await failure(attachments.getDownloadUrl(...IDS, "a1"));
  });

  it("raises the API's own error when Plane refuses", async () => {
    nock(BASE)
      .get(`${ATTACHMENTS}a1/download/`)
      .reply(404, { type: "about:blank", title: "Not found", status: 404, code: "not_found" });
    await expect(attachments.getDownloadUrl(...IDS, "a1")).rejects.toMatchObject({ statusCode: 404 });
  });

  it("does not follow a redirect from storage", async () => {
    redirect(SIGNED);
    nock(STORAGE).get("/bucket/a1").query(true).reply(302, "", { Location: "http://169.254.169.254/" });
    expect((await failure(attachments.download(...IDS, "a1"))).statusCode).toBe(302);
  });

  it("stops at `maxBytes`", async () => {
    redirect(SIGNED);
    nock(STORAGE).get("/bucket/a1").query(true).reply(200, "x".repeat(11));
    expect((await failure(attachments.download(...IDS, "a1", { maxBytes: 10 }))).message).toContain("10 byte limit");

    redirect(SIGNED);
    nock(STORAGE).get("/bucket/a1").query(true).reply(200, "x".repeat(10));
    expect((await attachments.download(...IDS, "a1", { maxBytes: 10 })).data).toHaveLength(10);
  });

  it.each([-1, NaN])("does not read a `maxBytes` of %d as no limit", async (maxBytes) => {
    redirect(SIGNED);
    nock(STORAGE).get("/bucket/a1").query(true).reply(200, "x");
    expect((await failure(attachments.download(...IDS, "a1", { maxBytes }))).message).toContain("byte limit");
  });

  it("reports the status of a refused download, whatever `maxBytes` says about its body", async () => {
    redirect(SIGNED);
    nock(STORAGE).get("/bucket/a1").query(true).reply(403, "x".repeat(11));
    expect((await failure(attachments.download(...IDS, "a1", { maxBytes: 10 }))).statusCode).toBe(403);
  });

  it("refuses a type that is not in `allowedContentTypes`", async () => {
    const allowedContentTypes = ["image/png"];
    const stored = (type: string) =>
      nock(STORAGE)
        .get("/bucket/a1")
        .query(true)
        .reply(200, "x", type === "" ? {} : { "Content-Type": type });

    redirect(SIGNED);
    stored("text/html; charset=utf-8");
    const error = await failure(attachments.download(...IDS, "a1", { allowedContentTypes }));
    expect(error.message).toContain('"text/html". Supported: image/png.');

    redirect(SIGNED);
    stored("");
    expect((await failure(attachments.download(...IDS, "a1", { allowedContentTypes }))).message).toContain("unknown");

    redirect(SIGNED);
    stored("image/png");
    expect((await attachments.download(...IDS, "a1", { allowedContentTypes })).contentType).toBe("image/png");
  });

  it.each([
    ["refuses", SIGNED],
    // Port 1 refuses for real: nock's simulated failure errors again on a later tick, in another test.
    ["is unreachable", "http://127.0.0.1:1/bucket/a1?X-Amz-Signature=topsecret"],
  ])("keeps the signed URL out of the error when storage %s", async (_name, signed) => {
    redirect(signed);
    if (signed === SIGNED) nock(STORAGE).get("/bucket/a1").query(true).reply(403, SIGNED);
    expect(everythingIn(await failure(attachments.download(...IDS, "a1")))).not.toContain("topsecret");
  });
});

describe("uploading", () => {
  const registered = (upload_data: unknown) =>
    nock(BASE)
      .post(ATTACHMENTS, { name: "a.txt", type: "text/plain", size: 5 })
      .reply(200, { asset_id: "a1", asset_url: null, attachment: { id: "a1" }, upload_data });
  const FORM = { url: `${STORAGE}/bucket`, fields: { key: "a1", policy: "topsecret" } };

  it("registers the file, sends the signed form without a Plane credential, and confirms", async () => {
    registered(FORM);
    let sent = "";
    nock(STORAGE, { badheaders: PLANE_HEADERS })
      .post("/bucket", (body: string) => {
        sent = body;
        return true;
      })
      .matchHeader("content-type", /^multipart\/form-data; boundary=/)
      .reply(204);
    nock(BASE)
      .patch(`${ATTACHMENTS}a1/`, { is_uploaded: true })
      .query({ fields: "is_uploaded" })
      .reply(200, { id: "a1", is_uploaded: true });

    const attachment = await attachments.uploadFromBytes(...IDS, FILE, { fields: ["is_uploaded"] });

    expect(attachment).toEqual({ id: "a1", is_uploaded: true });
    // Storage ignores every form field that comes after the file.
    const order = ["topsecret", 'name="file"; filename="a.txt"', "text/plain", "hello"].map((part) =>
      sent.indexOf(part)
    );
    expect(order.every((at, index) => at > (order[index - 1] ?? 0))).toBe(true);
  });

  it("does not confirm an upload that storage refused, and does not leak the form", async () => {
    registered(FORM);
    nock(STORAGE).post("/bucket").reply(403, "topsecret");

    const error = await failure(attachments.uploadFromBytes(...IDS, FILE));
    expect(error.statusCode).toBe(403);
    expect(everythingIn(error)).not.toContain("topsecret");
  });

  it("says so when the server gives no upload URL", async () => {
    registered(null);
    const { message } = await failure(attachments.uploadFromBytes(...IDS, FILE));
    expect(message).toContain("no upload URL");
    // The record exists all the same, and this is the only place its id turns up.
    expect(message).toContain("Attachment a1 has no file");
  });

  it("rejects an unknown field before it registers anything", async () => {
    await expect(attachments.uploadFromBytes(...IDS, FILE, { fields: ["nope" as never] })).rejects.toThrow(/nope/);
  });
});

import axios from "axios";
import nock from "nock";

const STORAGE = "https://storage.example.com";

afterEach(() => {
  delete axios.defaults.headers.common["X-Api-Key"];
  delete axios.defaults.auth;
  nock.cleanAll();
});

it("sends storage nothing an application put in the shared axios defaults", async () => {
  axios.defaults.headers.common["X-Api-Key"] = "secret";
  axios.defaults.auth = { username: "u", password: "p" };
  // Required here and not imported above: the defaults are copied when the module loads.
  const { downloadFromStorage, uploadToStorage } =
    jest.requireActual<typeof import("../../src/api/storage")>("../../src/api/storage");

  const storage = nock(STORAGE, { badheaders: ["x-api-key", "authorization"] });
  storage.get("/f").reply(200, "hello");
  storage.post("/", /name="key"[^]*a1[^]*name="file"; filename="a.txt"[^]*hello/).reply(204);

  expect(Buffer.from((await downloadFromStorage(`${STORAGE}/f`)).data).toString()).toBe("hello");
  await uploadToStorage(
    { url: `${STORAGE}/`, fields: { key: "a1" } },
    { name: "a.txt", data: new TextEncoder().encode("hello") },
    "a1"
  );
  expect(storage.isDone()).toBe(true);
});

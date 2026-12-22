
import { describe, expect, it, beforeEach } from "vitest";
import axios from "axios";
import api, { setAccessToken } from "./axios";

describe("axios configuration", () => {
  beforeEach(() => {
    setAccessToken(null);
  });

  it("should create an Axios instance with the correct configuration", () => {
    expect(api.defaults.baseURL).toBe(import.meta.env.VITE_API_URL);
    expect(api.defaults.withCredentials).toBe(true);
  });

  it("should attach the access token to outgoing requests", async () => {
    setAccessToken("test-access-token");

    const config = await api.interceptors.request.handlers![0]!.fulfilled!({
      headers: new axios.AxiosHeaders(),
    } as never);

    expect(config.headers.Authorization).toBe(
      "Bearer test-access-token"
    );
  });

  it("should not attach an Authorization header when no access token exists", async () => {
    setAccessToken(null);

    const config = await api.interceptors.request.handlers![0]!.fulfilled!({
      headers: new axios.AxiosHeaders(),
    } as never);

    expect(config.headers.Authorization).toBeUndefined();
  });

  it("should return the request configuration unchanged when no access token exists", async () => {
    setAccessToken(null);

    const requestConfig = {
      headers: new axios.AxiosHeaders(),
    };

    const result = await api.interceptors.request.handlers![0]!.fulfilled!(
      requestConfig as never
    );

    expect(result).toBe(requestConfig);
  });
});

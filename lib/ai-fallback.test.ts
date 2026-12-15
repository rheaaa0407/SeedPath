
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import baker from "../examples/baker.json";
import { SAMPLE_VENTURES } from "../examples/ventures";

const { mockCreate } = vi.hoisted(() => ({
  mockCreate: vi.fn(),
}));

vi.mock("groq-sdk", () => ({
  default: class MockGroq {
    chat = {
      completions: {
        create: mockCreate,
      },
    };
  },
}));

import { generatePlan } from "./ai";

beforeEach(() => {
  mockCreate.mockReset();
});

describe("AI fallback", () => {
  it("uses the bakery backup when Groq fails", async () => {
    mockCreate.mockRejectedValue(
      new Error("Service unavailable"),
    );

    const plan = await generatePlan(baker.venture);

    expect(plan).toEqual(baker.plan);
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });

  it("uses the backup after an authentication error", async () => {
    mockCreate.mockRejectedValue(
      new Error("401 Invalid API key"),
    );

    await expect(
      generatePlan(baker.venture),
    ).resolves.toEqual(baker.plan);
  });

  it("uses the backup after a request timeout", async () => {
    mockCreate.mockRejectedValue(
      new Error("Request timed out"),
    );

    await expect(
      generatePlan(baker.venture),
    ).resolves.toEqual(baker.plan);
  });

  it("uses the backup after rate limiting", async () => {
    mockCreate.mockRejectedValue(
      new Error("429 Too many requests"),
    );

    await expect(
      generatePlan(baker.venture),
    ).resolves.toEqual(baker.plan);
  });

  it.each(SAMPLE_VENTURES)(
    "uses the correct backup for $slug",
    async (sample) => {
      mockCreate.mockRejectedValue(
        new Error("Service unavailable"),
      );

      await expect(
        generatePlan(sample.venture),
      ).resolves.toEqual(sample.plan);
    },
  );

  it("does not return an unrelated plan", async () => {
    mockCreate.mockRejectedValue(
      new Error("Service unavailable"),
    );

    const venture = {
      ...baker.venture,
      name: "Unknown Business",
      description: "An unrelated business.",
    };

    await expect(
      generatePlan(venture),
    ).rejects.toThrow();
  });

  it("uses the backup for an invalid AI response", async () => {
    mockCreate.mockResolvedValue({
      choices: [
        {
          message: {
            content: "This is not valid JSON",
          },
        },
      ],
    });

    await expect(
      generatePlan(baker.venture),
    ).resolves.toEqual(baker.plan);
  });

  it("uses the backup for an incomplete AI plan", async () => {
    mockCreate.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              targetCustomer: "",
              risks: [],
              nextSteps: [],
            }),
          },
        },
      ],
    });

    await expect(
      generatePlan(baker.venture),
    ).resolves.toEqual(baker.plan);
  });
});

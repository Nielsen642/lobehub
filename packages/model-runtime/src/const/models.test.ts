import { describe, expect, it } from 'vitest';

import { responsesAPIModels, responsesAPIRequiredModels } from './models';

describe('responses API model sets', () => {
  it('responsesAPIRequiredModels is a subset of responsesAPIModels', () => {
    // Invariant: every required model must also live in the broader
    // responsesAPIModels set, so existing consumers (Azure, GitHub Copilot,
    // newapi/aihubmix/opencodeZen routing, src/services/chat) stay correct
    // without having to know about the new "required" tier.
    for (const model of responsesAPIRequiredModels) {
      expect(responsesAPIModels.has(model)).toBe(true);
    }
  });

  it('keeps Pro-tier models in the required set', () => {
    // These models have no /v1/chat/completions endpoint and would fail if
    // routed through chat/completions when the user disables the toggle.
    expect(responsesAPIRequiredModels.has('o1-pro')).toBe(true);
    expect(responsesAPIRequiredModels.has('o3-pro')).toBe(true);
    expect(responsesAPIRequiredModels.has('gpt-5-pro')).toBe(true);
    expect(responsesAPIRequiredModels.has('gpt-5.5-pro')).toBe(true);
    expect(responsesAPIRequiredModels.has('codex-mini-latest')).toBe(true);
    expect(responsesAPIRequiredModels.has('computer-use-preview')).toBe(true);
  });

  it('keeps soft-preferred GPT-5 models out of the required set', () => {
    // These work through chat/completions, so the user's enableResponseApi
    // toggle must be honored for them.
    expect(responsesAPIRequiredModels.has('gpt-5.2')).toBe(false);
    expect(responsesAPIRequiredModels.has('gpt-5.4')).toBe(false);
    expect(responsesAPIRequiredModels.has('gpt-5.4-mini')).toBe(false);
    expect(responsesAPIRequiredModels.has('gpt-5.4-nano')).toBe(false);
    expect(responsesAPIRequiredModels.has('gpt-5.5')).toBe(false);

    // But they still live in responsesAPIModels so the default behavior
    // (Responses API when toggle is on) is preserved.
    expect(responsesAPIModels.has('gpt-5.2')).toBe(true);
    expect(responsesAPIModels.has('gpt-5.5')).toBe(true);
  });
});

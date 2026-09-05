import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ATLAS_PUBLIC_LAUNCH_POLICY_PATH } from "../../src/lib/contracts/public-launch-policy";
import { PUBLIC_LAUNCH_REVIEW_SET_PATH } from "../../src/lib/governance/public-launch-review-set";
import { REVIEW_SET_V2_MANIFEST_PATH } from "../../src/lib/governance/review-set";
import {
  loadPublicLaunchPolicyBinding,
  loadPublicLaunchReviewSetBinding,
  loadReviewSetBindings,
} from "../../scripts/release-check";

const cleanupRoots: string[] = [];

afterEach(() => {
  for (const root of cleanupRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

function fixtureRoot(): { sandbox: string; root: string } {
  const sandbox = mkdtempSync(join(tmpdir(), "atlas-launch-policy-loader-"));
  cleanupRoots.push(sandbox);
  const root = join(sandbox, "repo", "nested");
  mkdirSync(root, { recursive: true });
  return { sandbox, root };
}

describe("release-check public launch policy loader", () => {
  it("loads bytes only from the sole authorized policy path", () => {
    const { root } = fixtureRoot();
    const fullPath = join(root, ATLAS_PUBLIC_LAUNCH_POLICY_PATH);
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, "authorized-policy-bytes");

    const loaded = loadPublicLaunchPolicyBinding(
      root,
      ATLAS_PUBLIC_LAUNCH_POLICY_PATH,
    );
    expect(loaded).toEqual({
      bytes: readFileSync(fullPath),
      path: ATLAS_PUBLIC_LAUNCH_POLICY_PATH,
    });
  });

  it("does not read an existing but unauthorized in-repository path", () => {
    const { root } = fixtureRoot();
    const declaredPath = "src/data/governance/copied-launch-policy.json";
    const fullPath = join(root, declaredPath);
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, "must-not-be-loaded");

    expect(loadPublicLaunchPolicyBinding(root, declaredPath)).toBeNull();
  });

  it("does not resolve or read a traversal path outside the repository", () => {
    const { sandbox, root } = fixtureRoot();
    const declaredPath = "../../outside-launch-policy.json";
    writeFileSync(join(sandbox, "outside-launch-policy.json"), "outside");

    expect(loadPublicLaunchPolicyBinding(root, declaredPath)).toBeNull();
  });
});

describe("release-check public launch review-set loader", () => {
  it("loads the sole public bundle only after the exact launch policy path is authorized", () => {
    const { root } = fixtureRoot();
    const fullPath = join(root, PUBLIC_LAUNCH_REVIEW_SET_PATH);
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, "authorized-public-review-set-bytes");

    expect(
      loadPublicLaunchReviewSetBinding(root, ATLAS_PUBLIC_LAUNCH_POLICY_PATH),
    ).toEqual({
      bytes: readFileSync(fullPath),
      path: PUBLIC_LAUNCH_REVIEW_SET_PATH,
    });
  });

  it.each([
    "src/data/governance/copied-launch-policy.json",
    "../../outside-launch-policy.json",
  ])(
    "does not read the public bundle for unauthorized policy path %s",
    (path) => {
      const { sandbox, root } = fixtureRoot();
      const outside = join(sandbox, "outside-launch-policy.json");
      writeFileSync(outside, "outside");

      expect(loadPublicLaunchReviewSetBinding(root, path)).toBeNull();
    },
  );

  it("retains the fixed legacy review bytes until the exact launch policy is validated", () => {
    const { root } = fixtureRoot();
    const legacyPath = join(root, REVIEW_SET_V2_MANIFEST_PATH);
    const publicPath = join(root, PUBLIC_LAUNCH_REVIEW_SET_PATH);
    mkdirSync(dirname(legacyPath), { recursive: true });
    writeFileSync(legacyPath, "legacy-review-set-bytes");
    writeFileSync(publicPath, "public-review-set-bytes");

    expect(
      loadReviewSetBindings(root, ATLAS_PUBLIC_LAUNCH_POLICY_PATH),
    ).toEqual({
      reviewSetBytes: readFileSync(legacyPath),
      publicLaunchReviewSet: {
        bytes: readFileSync(publicPath),
        path: PUBLIC_LAUNCH_REVIEW_SET_PATH,
      },
    });
  });

  it.each([
    "src/data/governance/copied-launch-policy.json",
    "../../outside-launch-policy.json",
  ])(
    "retains fixed legacy bytes without reading a public bundle for %s",
    (declaredPath) => {
      const { root } = fixtureRoot();
      const legacyPath = join(root, REVIEW_SET_V2_MANIFEST_PATH);
      mkdirSync(dirname(legacyPath), { recursive: true });
      writeFileSync(legacyPath, "legacy-review-set-bytes");

      expect(loadReviewSetBindings(root, declaredPath)).toEqual({
        reviewSetBytes: readFileSync(legacyPath),
        publicLaunchReviewSet: null,
      });
    },
  );
});

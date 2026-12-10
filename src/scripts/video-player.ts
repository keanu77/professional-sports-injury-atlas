import { isEnglishPage, uiText } from "./page-language";
/** Click-to-load playback with local covers, retryable errors and announced status. */

import {
  createPlayer,
  loadIframeApi,
  type YouTubePlayerInstance,
} from "../lib/video/youtube-api-adapter";
import { buildPrivacyEnhancedEmbedUrl } from "../lib/video/youtube";
import { createPlaybackTracker } from "../lib/video/playback-tracking";
import { observationEmbedFor } from "../lib/videos/observation-provider";

type PlayerState = "idle" | "loading" | "requested" | "ready" | "failed";

interface VideoController {
  state: PlayerState;
  player: YouTubePlayerInstance | null;
}

const READY_TIMEOUT_MS = 8000;

function awaitReady(
  controller: VideoController,
  namespace: Parameters<typeof createPlayer>[0],
  iframe: HTMLIFrameElement,
  onFailure: () => void,
  onPlaying: () => void,
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error("youtube-player-ready-timeout"));
    }, READY_TIMEOUT_MS);
    controller.player = createPlayer(namespace, iframe, {
      onPlaying,
      onReady: () => {
        window.clearTimeout(timer);
        resolve();
      },
      onError: () => {
        window.clearTimeout(timer);
        onFailure();
        reject(new Error("youtube-player-error"));
      },
    });
  });
}

function setupEmbed(root: HTMLElement): void {
  const scope = root.dataset.videoScope ?? "";
  const button = root.querySelector<HTMLButtonElement>("[data-video-load]");
  const stage = root.querySelector<HTMLElement>("[data-video-stage]");
  const facade = root.querySelector<HTMLElement>("[data-video-facade]");
  const failureNote = root.querySelector<HTMLElement>("[data-video-failure]");
  if (scope === "" || button === null || stage === null || facade === null)
    return;
  if (root.dataset.videoWired === "true") return;
  root.dataset.videoWired = "true";

  const status = root.querySelector<HTMLElement>("[data-video-status]");
  const controller: VideoController = { state: "idle", player: null };
  const trackPlayback = createPlaybackTracker(root.dataset.videoId ?? "");
  let activeIframe: HTMLIFrameElement | null = null;
  root.dataset.videoState = "idle";

  const fail = (iframe: HTMLIFrameElement): void => {
    if (activeIframe !== iframe) return;
    // Removing the focused iframe moves focus to the document body. Capture
    // ownership first so a delayed error never pulls a reader back here.
    const restoreFocus = stage.contains(document.activeElement);
    activeIframe = null;
    iframe.remove();
    controller.player = null;
    controller.state = "failed";
    root.dataset.videoState = "failed";
    facade.hidden = false;
    if (failureNote !== null) failureNote.hidden = false;
    if (status !== null)
      status.textContent = uiText(
        "播放器載入或播放失敗。可重新載入，或使用下方原始影片連結。",
        "The video could not play. Reload the player or use the original video link below.",
      );
    button.setAttribute(
      "aria-label",
      root.dataset.videoProvider === "mlb"
        ? uiText(
            "重新開啟 MLB 官方影片播放器框架",
            "Reopen the official MLB player",
          )
        : uiText("重新載入 YouTube 播放器", "Reload the YouTube player"),
    );
    if (restoreFocus) button.focus();
  };

  button.addEventListener("click", () => {
    if (
      controller.state === "loading" ||
      controller.state === "requested" ||
      controller.state === "ready"
    )
      return;
    const videoId = root.dataset.videoId ?? "";
    const provider = root.dataset.videoProvider ?? "youtube";
    let embedSrc: string;
    try {
      if (provider === "mlb") {
        const embed = observationEmbedFor("mlb", root.dataset.videoKey ?? "");
        if (embed === null) return;
        embedSrc = embed.src;
      } else {
        embedSrc = buildPrivacyEnhancedEmbedUrl(
          "youtube",
          videoId,
          window.location.origin,
        );
      }
    } catch {
      return;
    }

    controller.state = "loading";
    root.dataset.videoState = "loading";
    if (status !== null)
      status.textContent =
        provider === "mlb"
          ? uiText(
              "正在開啟 MLB 官方影片播放器框架…",
              "Opening the official MLB player…",
            )
          : uiText("正在載入 YouTube 播放器…", "Loading the YouTube player…");
    if (failureNote !== null) failureNote.hidden = true;

    const iframe = document.createElement("iframe");
    activeIframe = iframe;
    const start = Number(root.dataset.videoStart ?? 0);
    if (provider === "youtube") {
      const url = new URL(embedSrc);
      if (Number.isSafeInteger(start) && start > 0)
        url.searchParams.set("start", String(start));
      if (isEnglishPage()) url.searchParams.set("hl", "en");
      embedSrc = url.href;
    }
    iframe.src = embedSrc;
    iframe.title =
      root.dataset.videoTitle ?? uiText("案例影片播放器", "Case video player");
    iframe.loading = "lazy";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allow = "encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    iframe.className = "case-video-frame";
    if (provider === "mlb")
      iframe.addEventListener("error", () => fail(iframe), { once: true });

    facade.hidden = true;
    stage.prepend(iframe);
    iframe.focus();

    if (provider === "mlb") {
      controller.state = "requested";
      root.dataset.videoState = "requested";
      if (status !== null)
        status.textContent = uiText(
          "已開啟 MLB 官方影片播放器框架；若無法播放，請使用下方原始影片連結。",
          "The MLB player is open. If playback is unavailable, use the original video link below.",
        );
      return;
    }

    loadIframeApi()
      .then((namespace) => {
        if (activeIframe !== iframe) return;
        return awaitReady(
          controller,
          namespace,
          iframe,
          () => fail(iframe),
          () => {
            if (activeIframe === iframe && controller.state !== "failed")
              trackPlayback();
          },
        );
      })
      .then(() => {
        if (activeIframe !== iframe) return;
        controller.state = "ready";
        root.dataset.videoState = "ready";
        if (status !== null)
          status.textContent = uiText(
            "播放器已載入，可開始播放。",
            "The video is ready to play.",
          );
      })
      .catch(() => {
        fail(iframe);
      });
  });
  button.hidden = false;
}

/** Wires every click-to-load card on the page. Idempotent. */
export function initCaseVideos(root: Document = document): void {
  for (const embed of root.querySelectorAll<HTMLElement>(
    "[data-video-embed]",
  )) {
    setupEmbed(embed);
  }
}

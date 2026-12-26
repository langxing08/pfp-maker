"use client";

// The avatar booth — the site's whole product in one client component.
//
// A photo the visitor picks never leaves the page: decode, crop, style and
// save all happen in this component's canvases. The styles are deterministic
// image treatments (rings, pixelation, posterising, washes) drawn with canvas
// code, never an AI model — the copy promises "no AI", and this code is what
// keeps that promise. The free export is an honest 512 px PNG with a small
// watermark, exactly as the pricing page states.

import { useEffect, useRef, useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";
import { formatMessage } from "@/lib/ui-strings";
import { Dropzone, Field, PrimaryAction, ToolFrame } from "@/components/Layout";
import { paintAvatar } from "@/lib/pfp-render";

const MAX_BYTES = 10 * 1024 * 1024;
const MAX_BYTES_TEXT = "10 MB";
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];
const FREE_SIZE = 512; // the free preview's real size; packs unlock HD
const SAMPLE_PATH = "/images/sample-portrait.png";
// The palette constants and the whole avatar pipeline live in
// @/lib/pfp-render (the tool and the shipped sample PNGs share one renderer).

const PLATFORMS = [
  { id: "512", key: "platformDiscord" },
  { id: "1080", key: "platformInstagram" },
  { id: "400", key: "platformTikTok" },
  { id: "640", key: "platformX" },
] as const;

const STYLES = [
  { id: "plain", key: "stylePlain" },
  { id: "ring", key: "styleRing" },
  { id: "cartoon", key: "styleCartoon" },
  { id: "pixel", key: "stylePixel" },
  { id: "neon", key: "styleNeon" },
  { id: "watercolor", key: "styleWatercolor" },
  { id: "pride", key: "stylePride" },
  { id: "gaming", key: "styleGaming" },
] as const;

type StyleId = (typeof STYLES)[number]["id"];
type Photo = { name: string; src: CanvasImageSource; width: number; height: number };
type Offset = { x: number; y: number };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Decode an object URL into a drawable photo, capping its long side at 2400 px. */
async function decodePhoto(url: string): Promise<Photo> {
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("decode"));
    img.src = url;
  });
  let src: CanvasImageSource = img;
  let width = img.naturalWidth || 0;
  let height = img.naturalHeight || 0;
  const longSide = Math.max(width, height);
  if (longSide > 2400 && longSide > 0) {
    const scale = 2400 / longSide;
    const capped = document.createElement("canvas");
    capped.width = Math.max(1, Math.round(width * scale));
    capped.height = Math.max(1, Math.round(height * scale));
    const ctx = capped.getContext("2d");
    if (ctx) {
      ctx.drawImage(img, 0, 0, capped.width, capped.height);
      src = capped;
      width = capped.width;
      height = capped.height;
    }
  }
  return { name: "", src, width, height };
}

// paintAvatar is shared with scripts/make-samples.ts (see @/lib/pfp-render),
// so the sample images on this page come from the same code the tool runs.

export default function PfpTool({
  strings: t,
  defaultStyle = "plain",
}: {
  strings: UiStrings;
  /** The style the booth opens on; the chips beside it stay switchable. */
  defaultStyle?: StyleId;
}) {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [status, setStatus] = useState<"empty" | "loaded" | "working" | "done">("empty");
  const [errorCode, setErrorCode] = useState<"unsupported_format" | "too_large" | "decode" | null>(null);
  const [errorText, setErrorText] = useState("");
  const [style, setStyle] = useState<StyleId>(defaultStyle);
  const [platform, setPlatform] = useState("512");
  const [zoom, setZoom] = useState(100);
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
  const [over, setOver] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const stripRefs = useRef<Array<HTMLCanvasElement | null>>([]);
  const photoUrlRef = useRef<string | null>(null);
  const resultUrlRef = useRef<string | null>(null);
  const dragRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Free up the object URLs this session made.
  useEffect(
    () => () => {
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    },
    [],
  );

  // Editing after a download invalidates the old cut: the download always
  // matches what the preview shows right now.
  useEffect(() => {
    setResultUrl((prev) => {
      if (prev && resultUrlRef.current === prev) {
        URL.revokeObjectURL(prev);
        resultUrlRef.current = null;
      }
      return null;
    });
    setStatus((current) => (current === "done" ? "loaded" : current));
  }, [zoom, offset, style]);

  // The result lands below the action on a phone; bring it into view once it exists.
  useEffect(() => {
    if (status === "done" && resultRef.current) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      resultRef.current.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
    }
  }, [status]);

  // Live preview: every canvas repaints on any change.
  useEffect(() => {
    if (!photo) return;
    const canvases = [previewRef.current, ...stripRefs.current];
    for (const canvas of canvases) {
      if (canvas) paintAvatar(canvas, photo, zoom, offset, style, true);
    }
  }, [photo, zoom, offset, style, status]);

  const panRange = (current: Photo | null, zoomPercent: number) => {
    if (!current) return { x: 1, y: 1 };
    // Cover fit against the plain circle's diameter, then the visitor's zoom.
    const base = Math.max(FREE_SIZE / current.width, FREE_SIZE / current.height) * (zoomPercent / 100);
    return {
      x: Math.max(1, (current.width * base - FREE_SIZE) / 2),
      y: Math.max(1, (current.height * base - FREE_SIZE) / 2),
    };
  };

  const adoptUrl = (url: string, name: string, autorun = false) => {
    if (photoUrlRef.current && photoUrlRef.current !== url) URL.revokeObjectURL(photoUrlRef.current);
    photoUrlRef.current = url;
    decodePhoto(url)
      .then((decoded) => {
        const next = { ...decoded, name };
        setPhoto(next);
        setErrorCode(null);
        setErrorText("");
        setStatus("loaded");
        // The sample must show a working result, not just a loaded photo:
        // run the export once so the result panel and download appear.
        if (autorun) make(next);
      })
      .catch(() => {
        setErrorCode("decode");
        setErrorText(t.errorDecode);
      });
  };

  const onFile = (file: File | null | undefined) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setErrorCode("unsupported_format");
      setErrorText(t.errorUnsupported);
      return;
    }
    if (file.size > MAX_BYTES) {
      setErrorCode("too_large");
      setErrorText(formatMessage(t.errorTooLarge, { limit: MAX_BYTES_TEXT }));
      return;
    }
    adoptUrl(URL.createObjectURL(file), file.name);
  };

  const loadSample = () => {
    fetch(SAMPLE_PATH)
      .then((res) => {
        if (!res.ok) throw new Error("sample");
        return res.blob();
      })
      .then((blob) => adoptUrl(URL.createObjectURL(blob), "sample-portrait.png", true))
      .catch(() => {
        setErrorCode("decode");
        setErrorText(t.errorDecode);
      });
  };

  const make = (source: Photo | null = photo) => {
    if (!source || status === "working") return;
    setStatus("working");
    // Yield one frame so "Cutting…" paints before the synchronous render.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = FREE_SIZE;
          canvas.height = FREE_SIZE;
          paintAvatar(canvas, source, zoom, offset, style, true);
          canvas.toBlob((blob) => {
            if (!blob) {
              setErrorCode("decode");
              setErrorText(t.errorDecode);
              setStatus("loaded");
              return;
            }
            if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
            const url = URL.createObjectURL(blob);
            resultUrlRef.current = url;
            setResultUrl(url);
            setStatus("done");
          }, "image/png");
        } catch {
          setErrorCode("decode");
          setErrorText(t.errorDecode);
          setStatus("loaded");
        }
      }),
    );
  };

  const restart = () => {
    if (photoUrlRef.current) {
      URL.revokeObjectURL(photoUrlRef.current);
      photoUrlRef.current = null;
    }
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
    setPhoto(null);
    setResultUrl(null);
    setStatus("empty");
    setErrorCode(null);
    setErrorText("");
    setZoom(100);
    setOffset({ x: 0, y: 0 });
  };

  const move = (dx: number, dy: number, step: number) => {
    const range = panRange(photo, zoom);
    setOffset((current) => ({
      x: clamp(current.x + dx * step, -1, 1),
      y: clamp(current.y + dy * step, -1, 1),
    }));
  };

  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!photo) return;
    dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId || !photo) return;
    const width = event.currentTarget.getBoundingClientRect().width || 1;
    const scale = FREE_SIZE / width;
    const nextX = event.clientX - drag.x;
    const nextY = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
    const range = panRange(photo, zoom);
    setOffset((current) => ({
      x: clamp(current.x + (nextX * scale) / range.x, -1, 1),
      y: clamp(current.y + (nextY * scale) / range.y, -1, 1),
    }));
  };

  const endDrag = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current?.id === event.pointerId) dragRef.current = null;
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (!photo) return;
    const step = event.shiftKey ? 0.12 : 0.04;
    if (event.key === "ArrowLeft") move(-1, 0, step);
    else if (event.key === "ArrowRight") move(1, 0, step);
    else if (event.key === "ArrowUp") move(0, -1, step);
    else if (event.key === "ArrowDown") move(0, 1, step);
    else return;
    event.preventDefault();
  };

  const state = status === "working" ? "working" : status === "done" ? "success" : errorCode ? "error" : "idle";
  const ready = Boolean(photo) && status !== "working";

  return (
    <ToolFrame
      id="booth"
      className="booth"
      label={t.boothLabel}
      state={state}
      error={errorCode ?? undefined}
      input={
        <div
          className="booth-form"
          onDragOver={(event) => {
            event.preventDefault();
            setOver(true);
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setOver(false);
            onFile(event.dataTransfer.files?.[0]);
          }}
        >
          <div className="booth-stage">
          <Dropzone
            className={`booth-drop${photo ? " has-file" : ""}`}
            over={over}
            choose={photo ? t.replacePhoto : t.choosePhoto}
            file={
              <input
                ref={fileRef}
                type="file"
                className="booth-file-input"
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) => {
                  onFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            }
          >
            {photo ? (
              <p className="booth-file-row">
                <span className="booth-file-name">{photo.name || t.photoFileLabel}</span>
              </p>
            ) : (
              <>
                <p className="booth-drop-title">{t.dropTitle}</p>
                <p className="booth-drop-hint">{t.dropHint}</p>
              </>
            )}
          </Dropzone>
          <p className="booth-note">
            <button type="button" className="link-quiet" data-shipsite-sample onClick={loadSample}>
              {t.trySample}
            </button>
          </p>
          {photo ? (
            <div className="booth-frame">
              <canvas
                ref={previewRef}
                className="booth-preview"
                width={FREE_SIZE}
                height={FREE_SIZE}
                tabIndex={0}
                role="img"
                aria-label={t.canvasHint}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onKeyDown={onKeyDown}
              />
              <Field label={t.zoomLabel} htmlFor="booth-zoom" value={`${zoom}%`}>
                <input
                  id="booth-zoom"
                  className="booth-zoom"
                  type="range"
                  min={100}
                  max={300}
                  step={5}
                  value={zoom}
                  onChange={(event) => setZoom(Number(event.target.value))}
                />
              </Field>
              <p className="booth-note">{t.frameHint}</p>
            </div>
          ) : null}
          </div>
          <div className="booth-side">
          <Field label={t.platformLabel}>
            <div className="booth-chips" role="group" aria-label={t.platformLabel}>
              {PLATFORMS.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className="booth-chip"
                  aria-pressed={platform === entry.id}
                  onClick={() => setPlatform(entry.id)}
                >
                  {t[entry.key]}
                </button>
              ))}
            </div>
          </Field>
          <Field label={t.styleLabel}>
            <div className="booth-chips" role="group" aria-label={t.styleLabel}>
              {STYLES.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className="booth-chip"
                  aria-pressed={style === entry.id}
                  onClick={() => setStyle(entry.id)}
                >
                  {t[entry.key]}
                </button>
              ))}
            </div>
          </Field>
          <PrimaryAction
            className={`booth-btn${ready ? "" : " is-notready"}`}
            aria-disabled={ready ? undefined : true}
            aria-busy={status === "working" ? true : undefined}
            onClick={() => (photo ? make() : fileRef.current?.click())}
          >
            {!photo ? t.primaryNotReady : status === "working" ? t.primaryWorking : t.primaryReady}
          </PrimaryAction>
          <p className="booth-status" role="status">
            {errorCode
              ? errorText
              : status === "working"
                ? t.statusWorking
                : status === "done"
                  ? t.statusReady
                  : photo
                      ? t.statusLoaded
                      : ""}
          </p>
          </div>
        </div>
      }
      result={
        status === "done" && photo ? (
          <div className="booth-result" ref={resultRef} data-tool-output="ready">
            <h3 className="booth-result-title">{t.resultTitle}</h3>
            <div className="booth-strip">
              {[
                { px: 144, cap: t.stripCapFull },
                { px: 88, cap: t.stripCapMid },
                { px: 64, cap: t.stripCapSmall },
              ].map((row, index) => (
                <div className={`booth-crop${status === "done" ? " is-in" : ""}`} key={row.cap}>
                  <canvas
                    ref={(el) => {
                      stripRefs.current[index] = el;
                    }}
                    className="booth-crop-img"
                    width={row.px * 2}
                    height={row.px * 2}
                    style={{ width: row.px }}
                    aria-hidden="true"
                  />
                  <span className="booth-crop-cap">{row.cap}</span>
                </div>
              ))}
            </div>
            {status === "done" && resultUrl ? (
              <>
                <a className="booth-btn" href={resultUrl} download="pfp-maker-512.png">
                  {t.downloadFree}
                </a>
                <p className="booth-note">{t.freeNote}</p>
                <p className="booth-note">{formatMessage(t.hdLine, { size: platform })}</p>
                <p className="booth-note">{formatMessage(t.resultMeta, { size: FREE_SIZE })}</p>
                <p className="booth-note">
                  <button type="button" className="link-quiet" onClick={restart}>
                    {t.restart}
                  </button>
                </p>
              </>
            ) : null}
            <p className="booth-note">{t.privacyLine}</p>
          </div>
        ) : null
      }
    />
  );
}

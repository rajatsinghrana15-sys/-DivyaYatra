import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MoreVertical, ChevronDown } from "lucide-react";

// items: [{ label, icon: Icon, onClick | href, danger, hidden }]
export default function ActionMenu({
  items,
  label,
  primary = false,
  align = "right",
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(null);
  const ref = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const list = items.filter((item) => !item.hidden);

  useLayoutEffect(() => {
    if (!open) return undefined;
    const placeMenu = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const width = Math.min(240, window.innerWidth - 16);
      const estimatedHeight = Math.min(360, list.length * 48 + 14);
      const left = Math.max(
        8,
        Math.min(
          align === "left" ? rect.left : rect.right - width,
          window.innerWidth - width - 8,
        ),
      );
      const roomBelow = window.innerHeight - rect.bottom - 8;
      const top = roomBelow >= Math.min(estimatedHeight, 150)
        ? rect.bottom + 6
        : Math.max(8, rect.top - estimatedHeight - 6);
      setPosition({ left, top, width });
    };
    placeMenu();
    window.addEventListener("resize", placeMenu);
    window.addEventListener("scroll", placeMenu, true);
    return () => {
      window.removeEventListener("resize", placeMenu);
      window.removeEventListener("scroll", placeMenu, true);
    };
  }, [align, list.length, open]);

  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => {
      if (
        !ref.current?.contains(event.target) &&
        !listRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  if (!list.length) return null;
  const menu = open && position
    ? createPortal(
        <div
          ref={listRef}
          className={`actionList ${align} actionListPortal`}
          role="menu"
          style={{ left: position.left, top: position.top, width: position.width }}
        >
          {list.map(({ label: itemLabel, icon: Icon, onClick, href, danger }) => {
            const body = <>{Icon && <Icon />}<span>{itemLabel}</span></>;
            const menuClass = `actionItem${danger ? " danger" : ""}`;
            return href ? (
              <a
                key={itemLabel}
                role="menuitem"
                className={menuClass}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                onClick={() => setOpen(false)}
              >
                {body}
              </a>
            ) : (
              <button
                key={itemLabel}
                type="button"
                role="menuitem"
                className={menuClass}
                onClick={() => {
                  setOpen(false);
                  onClick?.();
                }}
              >
                {body}
              </button>
            );
          })}
        </div>,
        document.body,
      )
    : null;

  return (
    <div className={`actionMenu ${className}`.trim()} ref={ref}>
      <button
        ref={triggerRef}
        type="button"
        className={label ? `actionTrigger ${primary ? "primary" : ""}` : "actionKebab"}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={typeof label === "string" ? label : label ? undefined : "More actions"}
        onClick={() => {
          setPosition(null);
          setOpen((current) => !current);
        }}
      >
        {label ? <>{label}<ChevronDown /></> : <MoreVertical />}
      </button>
      {menu}
    </div>
  );
}

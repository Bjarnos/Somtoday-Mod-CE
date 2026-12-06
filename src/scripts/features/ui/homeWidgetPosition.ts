import { get } from "../../save_version_management";

export function homeWidgetPosition() {
    const width = document.documentElement.clientWidth;
    const layout = Number(get("layout"));
    const inset = (side: string) => {
        const probe = document.createElement("div");
        probe.style.cssText =
            "position:fixed;visibility:hidden;pointer-events:none;width:0;height:0;";
        probe.style.setProperty(
            side,
            `max(0px, var(--safe-area-inset-${side}, 0px))`,
        );
        document.body.append(probe);
        const rect = probe.getBoundingClientRect();
        probe.remove();
        return Math.max(0, side === "left" ? rect.left : width - rect.right);
    };
    const left = layout === 2 || layout === 5 ? inset("left") : 0;
    const right = layout === 3 ? inset("right") : 0;
    const header = document.querySelector<HTMLElement>(
        layout === 5 ? "#mod-top-menu" : "sl-header",
    );
    const rect = header?.getBoundingClientRect();
    const top =
        rect && rect.height > 0 && rect.height < 160 && rect.width > 200
            ? Math.max(0, rect.bottom)
            : 0;
    return { left, right, top, width: Math.max(0, width - left - right) };
}

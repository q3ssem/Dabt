"""Classic discovery round drivers built from visible board state."""
import re
import time
from collections import deque
from math import isqrt

from playwright.sync_api import expect


def sorter(frame):
    board = frame.locator(".dx-board")
    piece = board.locator(".dx-piece")
    expect(piece).to_have_text(re.compile("[▲●]"))
    for index in range(8):
        # The next piece may have the same color, shape and rule.
        # Its normal transition takes 380 ms and its input window is 2920 ms.
        if index:
            time.sleep(0.45)
        data = piece.evaluate("""piece => ({
            shape: piece.textContent,
            color: getComputedStyle(piece).color,
            rule: piece.previousElementSibling.textContent
        })""")
        if "الشكل" in data["rule"]:
            left = data["shape"] == "▲"
        else:
            assert "اللون" in data["rule"], data
            red, green, blue = map(int, re.findall(r"\d+", data["color"]))
            left = blue > red and green > red
        board.get_by_role("button", name="← يسار" if left else "يمين →").tap()
    expect(frame.locator(".dx-fb")).to_contain_text("٨ من ٨")


def read_grid(frame, target):
    cells = frame.locator(".dx-board .dx-cellb")
    layout = cells.evaluate_all("""cells => cells.map(cell => ({
        current: cell.classList.contains("me"),
        blocked: cell.classList.contains("wall"),
        text: cell.textContent
    }))""")
    size = isqrt(len(layout))
    assert size * size == len(layout)
    starts = [index for index, cell in enumerate(layout) if cell["current"]]
    goals = [index for index, cell in enumerate(layout) if cell["text"] == target]
    assert len(starts) == len(goals) == 1, layout
    walls = {index for index, cell in enumerate(layout) if cell["blocked"]}
    return cells, size, starts[0], goals[0], walls


def neighbors(position, size, walls):
    row, column = divmod(position, size)
    for row_step, column_step in [(-1, 0), (0, 1), (1, 0), (0, -1)]:
        y, x = row + row_step, column + column_step
        if 0 <= y < size and 0 <= x < size and y * size + x not in walls:
            yield y * size + x


def shortest_path(start, is_goal, steps):
    queue = deque([(start, ())])
    seen = {start}
    while queue:
        state, path = queue.popleft()
        if is_goal(state):
            return path
        for next_state, action in steps(state):
            if next_state not in seen:
                seen.add(next_state)
                queue.append((next_state, (*path, action)))
    raise AssertionError("No route through the visible board")


def rover(frame):
    cells, size, start, goal, walls = read_grid(frame, "💎")
    marker = cells.nth(start).locator("b")
    rotation = marker.evaluate("marker => Number(marker.style.transform.match(/-?\\d+/)[0])")
    directions = (-size, 1, size, -1)

    def steps(state):
        position, direction = state
        yield (position, (direction - 1) % 4), "↶ يسار"
        yield (position, (direction + 1) % 4), "↷ يمين"
        forward = position + directions[direction]
        if forward in neighbors(position, size, walls):
            yield (forward, direction), "↑ تقدّم"

    board = frame.locator(".dx-board")
    plan = shortest_path((start, rotation // 90), lambda state: state[0] == goal, steps)
    assert len(plan) <= board.locator(".dx-prog span").count(), plan
    for action in plan:
        board.get_by_role("button", name=action, exact=True).tap()
    board.get_by_role("button", name="▶ أرسل البرنامج", exact=True).tap()


def rings(frame):
    board = frame.locator(".dx-board")
    button = board.get_by_role("button", name="اعبر ▲", exact=True)
    circles = board.locator("svg circle[stroke-dasharray]")
    count = circles.count()
    for index in reversed(range(count)):
        ring = circles.nth(index)
        expect(ring).to_have_attribute("opacity", "1")
        # Wait for the visible rotating gap to center on the probe at the bottom.
        aligned = ring.evaluate("""ring => new Promise((resolve, reject) => {
            const radius = Number(ring.getAttribute("r"));
            const gap = Number(ring.getAttribute("stroke-dasharray").split(" ")[1]);
            const halfAngle = gap * 180 / (2 * Math.PI * radius);
            const end = performance.now() + 18000;
            const check = () => {
                const rotation = Number(ring.style.transform.match(/[-.\\d]+/)?.[0]);
                const fromBottom = ((90 - rotation + 360) % 360);
                if (fromBottom >= 360 - 1.4 * halfAngle &&
                    fromBottom <= 360 - 0.6 * halfAngle) return resolve(fromBottom);
                if (performance.now() > end) return reject(new Error("Ring did not align"));
                requestAnimationFrame(check);
            };
            check();
        })""")
        assert aligned is not None
        button.tap()
    expect(frame.locator(".dx-fb")).to_have_text("عبرت كل الحلقات بسلام!")

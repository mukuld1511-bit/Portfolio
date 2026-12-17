"""
Live Blender MCP Socket Client (localhost:9876)
Connects to the Blender MCP addon (View3D > Sidebar > BlenderMCP) when Blender is open,
and builds/syncs the 3D Agentic Workspace Studio directly into the active Blender viewport.
"""

import json
import os
import socket
import sys

HOST = "127.0.0.1"
PORT = 9876
BUILD_SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "build_studio.py")


def send_mcp_command(cmd_type: str, params: dict | None = None) -> dict:
    payload = {"type": cmd_type, "params": params or {}}
    with socket.create_connection((HOST, PORT), timeout=15) as sock:
        sock.sendall(json.dumps(payload).encode("utf-8"))
        chunks = []
        while True:
            data = sock.recv(65536)
            if not data:
                break
            chunks.append(data)
            try:
                return json.loads(b"".join(chunks).decode("utf-8"))
            except json.JSONDecodeError:
                continue
    raise RuntimeError("Empty response from Blender MCP socket")


def main():
    try:
        info = send_mcp_command("get_scene_info")
        print("[BlenderMCP] Connected:", json.dumps(info, indent=2)[:400])
    except OSError as exc:
        print(
            f"[BlenderMCP] Could not connect to {HOST}:{PORT} ({exc}).\n"
            "Open Blender 4.5 -> Press N in 3D Viewport -> BlenderMCP -> 'Connect to Claude' (port 9876),\n"
            "or run headless build via:\n"
            '  "C:\\Program Files\\Blender Foundation\\Blender 4.5\\blender.exe" --background --python blender/build_studio.py'
        )
        sys.exit(1)

    with open(BUILD_SCRIPT, "r", encoding="utf-8") as f:
        code = f.read()

    res = send_mcp_command("execute_code", {"code": code})
    print("[BlenderMCP] Sync result:", res)


if __name__ == "__main__":
    main()

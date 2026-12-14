"""Run a foreground Wi-Fi preview on a specific private IPv4 interface."""
import argparse
from ipaddress import IPv4Interface, ip_address, ip_network

import uvicorn
from starlette.middleware.trustedhost import TrustedHostMiddleware
from starlette.responses import Response

from .preview import app


def local_preview(interface: IPv4Interface):
    ranges = ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")
    if not any(interface.network.subnet_of(ip_network(net)) for net in ranges):
        raise ValueError("Use a private Wi-Fi IPv4 address and subnet prefix")

    restricted = TrustedHostMiddleware(app, allowed_hosts=[str(interface.ip)])

    async def preview(scope, receive, send):
        if scope["type"] == "http":
            peer = scope.get("client")
            if not peer or ip_address(peer[0]) not in interface.network:
                return await Response(status_code=403)(scope, receive, send)
            path = scope["path"]
            routes = {
                "/", "/v1/room/question", "/v1/room/speech", "/v1/health", "/v1/attempts", "/v1/episodes/plan",
                "/v1/episodes/feed-plan", "/v1/episodes/memory-plan",
            }
            if path not in routes and not path.startswith("/assets/"):
                return await Response(status_code=404)(scope, receive, send)
        await restricted(scope, receive, send)

    return preview


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("interface", type=IPv4Interface, help="Wi-Fi IPv4 address/prefix")
    parser.add_argument("--port", type=int, default=8787)
    args = parser.parse_args()
    uvicorn.run(
        local_preview(args.interface),
        host=str(args.interface.ip),
        port=args.port,
        proxy_headers=False,
        access_log=False,
        ws="none",
    )

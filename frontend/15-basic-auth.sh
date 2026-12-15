#!/bin/sh
set -eu

AUTH_USER="${AUTH_USER:-admin}"
AUTH_PASSWORD="${AUTH_PASSWORD:-}"

if [ -n "$AUTH_PASSWORD" ]; then
    htpasswd -bc /etc/nginx/.htpasswd "$AUTH_USER" "$AUTH_PASSWORD" >/dev/null 2>&1
    cat <<'EOF' > /etc/nginx/auth.snippet
auth_basic "RankPulse";
auth_basic_user_file /etc/nginx/.htpasswd;
EOF
else
    echo "# basic auth disabled (set AUTH_PASSWORD to enable)" > /etc/nginx/auth.snippet
fi

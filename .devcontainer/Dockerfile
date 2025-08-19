ARG VARIANT="3.10-bullseye"
FROM mcr.microsoft.com/vscode/devcontainers/python:0-${VARIANT}

ARG NODE_VERSION="none"
RUN if [ "${NODE_VERSION}" != "none" ]; then su vscode -c "umask 0002 && . /usr/local/share/nvm/nvm.sh && nvm install ${NODE_VERSION} 2>&1"; fi

RUN pip install poetry

COPY .devcontainer/post-setup-root.sh /tmp/post-setup-root.sh
RUN bash /tmp/post-setup-root.sh

COPY .devcontainer/post-setup-vscode.sh /tmp/post-setup-vscode.sh
RUN su vscode -c "bash /tmp/post-setup-vscode.sh"

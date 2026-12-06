#!/bin/bash
# usage: exa_contents.sh <url> <outfile.json>
exa-pp-cli contents --urls "[\"$1\"]" --text true --agent > "$2" 2>&1

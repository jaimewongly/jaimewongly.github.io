#!/bin/sh
# Downloads the source word lists into wordlists-raw/ (not committed).
# Run from the repo root, then: python -I tools/build_dictionary.py wordlists-raw
set -e
mkdir -p wordlists-raw/scowl
cd wordlists-raw
curl -sSL -o scowl.tar.gz "https://downloads.sourceforge.net/project/wordlist/SCOWL/2020.12.07/scowl-2020.12.07.tar.gz"
tar xzf scowl.tar.gz -C scowl
curl -sSL -o enable1.txt "https://raw.githubusercontent.com/dolph/dictionary/master/enable1.txt"
curl -sSL -o ldnoobw-en.txt "https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master/en"

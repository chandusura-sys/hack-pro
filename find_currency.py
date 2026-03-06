import os
import re

search_dir = '/Users/chandu/Documents/farmdirect/frontend/src'
for root, _, files in os.walk(search_dir):
    for filename in files:
        if filename.endswith(('.jsx', '.js')):
            filepath = os.path.join(root, filename)
            with open(filepath, 'r') as f:
                lines = f.readlines()
            for i, line in enumerate(lines):
                # find indices of $
                for m in re.finditer(r'\$', line):
                    idx = m.start()
                    # if it's ${, it might be string interpolation.
                    # but if it's >${ it's JSX text.
                    # or if it's $${ it's template literal currency.
                    # or if it's $[0-9] it's currency.
                    # let's just print lines that contain $ but NOT just `${` unless it's `> ${` or `$${` or `" $"`
                    # We will print the line with a highlighted $
                    print(f"{filepath}:{i+1}:{line.strip()}")
                    break

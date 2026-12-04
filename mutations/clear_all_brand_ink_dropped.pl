# "Clear all" keeps its ink when hovered: the brand ink is dropped from the hover rule.
s/(\.dims-line-clearall:hover \{\n)    color: var\(--block-dimensions-brand-ink\);\n/$1/;

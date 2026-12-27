# Every paint takes the chips out and puts them back, focus lost.
s/if \(drawn\.length !== nodes\.length \|\| nodes\.some\(\(node, at\) => node !== drawn\[at\]\)\) \{/if (nodes) {/;

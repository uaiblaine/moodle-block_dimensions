# The trail tooltip waits longer than the Design System's rest.
s/(\.trail-tip::after \{\n    opacity: 1;\n    transition-delay: )100ms/${1}400ms/;

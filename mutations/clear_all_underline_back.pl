# Put the underline back on "Clear all" at rest.
s/(    font-weight: 600;\n)    text-decoration: none;(\n    cursor: pointer;\n\}\n\n\/\* The chips row fades)/${1}    text-decoration: underline;$2/;

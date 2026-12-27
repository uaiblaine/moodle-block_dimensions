# A plan based on a template is read from its own rows, where it has none.
s/\} else if \(\$templateid\) \{\n(\s+)\$templateids\[\$templateid\]/} else if (false) {\n$1\$templateids[\$templateid]/;

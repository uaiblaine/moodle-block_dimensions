# A completed plan is read from its live competencies, not from the archive.
s/if \(\(int\) \$plan->get\('status'\) === plan::STATUS_COMPLETE\) \{\n(\s+)\$archived/if (false) {\n$1\$archived/;

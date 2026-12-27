# A link whose competency is gone still counts as a listed competency.
s/return \$DB->record_exists\('competency', \['id' => \$competencyid\]\);/return true;/;

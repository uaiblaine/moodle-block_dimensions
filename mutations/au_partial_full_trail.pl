# Continue is decided on the steps the card shows, not on the whole plan.
s/(\$payload\['haspartialtrail'\] = \$this->has_partial_trail\()\$competencydata\)/$1\$payload['trail'])/;

# A favourites-only request reads the trail of every active plan.
s/\(!\$favouritesonly \|\| isset\(\$planfavids\[\(int\) \$plan->get\('id'\)\]\)\)/true/;

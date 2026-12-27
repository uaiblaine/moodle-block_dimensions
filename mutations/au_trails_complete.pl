# A completed plan is asked for in the batch as a live one.
s/'iscomplete' => \(int\) \$plan->get\('status'\) === plan::STATUS_COMPLETE/'iscomplete' => false/;

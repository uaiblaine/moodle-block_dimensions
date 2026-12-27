# A failed batch of images fails the whole response.
s/(\n\s+\} catch \(\\Exception \$e\) \{\n\s+\/\/ Each card reads what it still lacks, and reports its own failure\.\n\s+)return;/$1throw \$e;/;

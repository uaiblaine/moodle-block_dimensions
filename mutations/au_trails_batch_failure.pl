# A failed batch of trails fails the whole response.
s/(\$this->fetch_bulk_trails\(\$missing\);\n\s+\} catch \(\\Exception \$e\) \{\n\s+)return;/$1throw \$e;/;

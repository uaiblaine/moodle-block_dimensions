# The module writes the action over the star's name.
s/(button\.setAttribute\('title', isfavourite \? strings\[1\] : strings\[0\]\);)/$1\n    button.setAttribute('aria-label', strings[0]);/;

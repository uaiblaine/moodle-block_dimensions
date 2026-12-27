# A press outside the line folds the search at once: the cards move under the pointer.
s/(!line\.contains\(target\)\) \{\s*)leaveSearch\(\);/$1closeSearch(false);/;

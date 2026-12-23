# Every paint draws new chips: a press on one is lost to the fold it waited for.
s/chip: before \? before\.chip : chipOf\(label\)/chip: chipOf(label)/;

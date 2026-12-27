# Tab waits for the click of a press.
s/if \(event\.key === 'Tab'\) \{(\s*)end\(\);/if (event.key === 'Tab') {$1pressed = true;/;

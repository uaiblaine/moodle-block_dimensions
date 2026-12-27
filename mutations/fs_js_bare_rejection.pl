# A lost connection is handed to core's notification as the bare string it came as, on which that throws.
s/Notification\.exception\(asError\(error, strings\)\);/Notification.exception(error);/;

const listeners: (() => void)[] = [];

/** 저장해 둔 기록을 기억하고 있는 곳에서 부른다. 백업을 불러오면 다시 읽도록 기억을 지운다. */
export const onRestore = (forget: () => void) => {
  listeners.push(forget);
};

export const forgetRecords = () => listeners.forEach((forget) => forget());

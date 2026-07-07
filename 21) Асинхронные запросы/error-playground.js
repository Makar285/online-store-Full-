const sum = (a, b) => {
  if(!a || !b) {
    throw new Error('Невалидный(ые) аргумент(ы)');
  } else {
    return a + b;
  };
};

try {
  console.log(sum(1));
} catch(err) {
  console.log("Error");
  console.log(err);
}

console.log('not error');
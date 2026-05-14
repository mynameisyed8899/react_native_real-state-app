export const formatPrice = (value: number): string => { // create function that takes a number and returns text

  if(value >= 10000000) { // check if value is 1 crore or more
    const cr = (value / 1000000) // convert number into crore style
      .toFixed(1) // keep 1 decimal place
      .replace(/\.0$/, ''); // remove .0 if not needed
    return `$${cr}Cr`; // return formatted crore price
  }
  if(value >= 100000) { // check if value is 1 lakh or more
    const l = (value / 100000) // convert number into lakh style
      .toFixed(1) // keep 1 decimal place
      .replace(/\.0$/, ''); // remove .0 if not needed
    return `$${l}L`; // return formatted lakh price
  }
  return `$${value.toLocaleString()}`; // for small numbers add commas like 5,000

}
export const changeCurrencyVnd = (price: any) => {
  if (typeof price !== "number" || isNaN(price)) {
    return (0).toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
    });
  }
  return price.toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
  });
};

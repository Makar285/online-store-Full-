function deleteProduct(productId) {
  console.log(productId);

  const btnEl = document.querySelector(`[onclick="deleteProduct(${productId})"]`).closest('.product');
  console.log(btnEl);

  fetch(`/admin/product/${productId}`, {
    method: "DELETE"
  })
  .then(res => {
    return res.json();
  })
  .then(data => {
    btnEl.remove();
    console.log(data);
  })
  .catch(err => {
    console.log(err);
  });
};
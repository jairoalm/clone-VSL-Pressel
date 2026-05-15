function htmlReplace($, original, local) {

  $(`img[src="${original}"]`)
    .attr("src", local);

  $(`link[href="${original}"]`)
    .attr("href", local);

  $(`script[src="${original}"]`)
    .attr("src", local);

}

module.exports = {
  htmlReplace,
};
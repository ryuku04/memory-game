// 写真は端末内で正方形に縮小するだけ（送信も保存もしない）
function shrink(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const side = Math.min(img.width, img.height);
      canvas.width = canvas.height = 300;
      canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 300, 300);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

export async function loadPhotos(files) {
  const images = (await Promise.all([...files].slice(0, 8).map(shrink))).filter(Boolean);
  return images.map((image, i) => ({ id: i + 1, name: `しゃしん${i + 1}`, image }));
}

import tensorflow as tf
from flask import Flask, jsonify, request
from flask_cors import CORS, cross_origin

app = Flask(__name__)
CORS(app)

# Read
file1 = tf.io.read_file('image.jfif')
image1 = tf.image.decode_jpeg(file1, channels=3)
# image1 = tf.image.convert_image_dtype(image1, dtype=tf.float32)
image1 = tf.image.rgb_to_grayscale(image1)
tf.shape(image1)
image1 = tf.expand_dims(image1, axis=0)

@app.route('/upload', methods=['POST'])
@cross_origin(origin='*')
def upload():
    image = request.files['image'].read()
    image2 = tf.io.decode_jpeg(image, channels=3)
    # image2 = tf.image.convert_image_dtype(image2, dtype=tf.float32)
    
    image2 = tf.image.rgb_to_grayscale(image2)
    tf.shape(image2)
    image2 = tf.expand_dims(image2, axis=0)

    ssim = tf.image.ssim(image1, image2, max_val=255, filter_size=50, filter_sigma=0.01, k1=0.1, k2=0.03)
    
    return jsonify({
        'score_default': ssim.numpy().tolist()[0]
    })

if __name__ == '__main__':
    app.run(debug=True)

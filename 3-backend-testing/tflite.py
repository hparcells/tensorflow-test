import numpy as np
import os
from flask import Flask, jsonify, request
from flask_cors import CORS, cross_origin

os.environ['TF_CPP_MIN_LOG_LEVEL'] = '1' 

import tensorflow as tf

TF_MODEL_FILE_PATH = 'models/good-bad-focus-5-64-16.tflite'
CLASS_NAMES = ['bad', 'good']

# CLASS_NAMES = ['bad-alignment', 'bad-color', 'bad-debris', 'bad-defocus', 'bad-focus', 'good-alignment', 'good-color', 'good-debris', 'good-defocus', 'good-focus']
# TF_MODEL_FILE_PATH = 'models/good-bad-focus-5-64-16.tflite'
# TF_MODEL_FILE_PATH = 'models/good-bad-focus-5-2048-32.tflite'


# Set up interpreter.
interpreter = tf.lite.Interpreter(model_path=TF_MODEL_FILE_PATH)
print(interpreter.get_signature_list())
classify = interpreter.get_signature_runner('serving_default')

def get_scores(image):
    # Load image.
    image_array = tf.keras.utils.img_to_array(image)
    image_array = tf.image.resize(image_array, (180, 180))
    image_array = tf.expand_dims(image_array, 0)

    # Get predictions.
    predictions = classify(keras_tensor=image_array)['output_0']
    scores = tf.nn.softmax(predictions)  

    return scores

def format_score(score):
    return "{:.10f}".format(score)

def print_predictions(scores):
    for i in range(len(CLASS_NAMES)):
        score = scores[0][i]
        formatted_score = "{:.10f}".format(score)

        if score == max(scores[0]):
            print(f"\033[92m{CLASS_NAMES[i]}: {formatted_score}\033[0m")
        else:
            print(f"\033[91m{CLASS_NAMES[i]}: {formatted_score}\033[0m")

def get_likely_prediction(scores):
    max_index = np.argmax(scores[0])
    prediction_class = CLASS_NAMES[max_index]
    score_tensor = scores[0][max_index]
    score = score_tensor.numpy().item()

    return [prediction_class, score]

app = Flask(__name__)
CORS(app)

@app.route('/upload', methods=['POST'])
@cross_origin(origin='*')
def upload():
    image = request.files['image'].read()
    image_decoded = tf.image.decode_jpeg(image, channels=3)
    
    scores = get_scores(image_decoded)
    print_predictions(scores)
    prediction = get_likely_prediction(scores)

    return jsonify({
        'prediction_class': prediction[0],
        'score': prediction[1]
    })

if __name__ == '__main__':
    app.run(debug=True)

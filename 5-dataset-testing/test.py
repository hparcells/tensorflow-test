TEST_DIR = "datasets/good-bad-3/bad/focus"
EXPECTED_OUTPUT = "bad"

import numpy as np
import os

os.environ['TF_CPP_MIN_LOG_LEVEL'] = '1' 

import tensorflow as tf

TF_MODEL_FILE_PATH = 'models/good-bad-focus-big-b32-(32)-e3.tflite'
CLASS_NAMES = ['bad', 'good']

interpreter = tf.lite.Interpreter(model_path=TF_MODEL_FILE_PATH)
print(interpreter.get_signature_list())
classify = interpreter.get_signature_runner('serving_default')

success = 0
tested = 0

for filename in os.listdir(TEST_DIR):
    image_path = os.path.join(TEST_DIR, filename)
    image = tf.keras.utils.load_img(image_path, target_size=(180, 180))
    image_array = tf.keras.utils.img_to_array(image)
    image_array = tf.image.resize(image_array, (180, 180))
    image_array = tf.expand_dims(image_array, 0)

    predictions = classify(keras_tensor=image_array)['output_0']
    scores = tf.nn.softmax(predictions)  

    max_index = np.argmax(scores[0])
    prediction_class = CLASS_NAMES[max_index]
    score_tensor = scores[0][max_index]
    score = score_tensor.numpy().item()

    if prediction_class == EXPECTED_OUTPUT:
        success += 1
    tested += 1

    print(f"Success: {success}/{tested} = {success/tested:.2%}")

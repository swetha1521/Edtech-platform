import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense
import numpy as np

class TensorFlowLearningModel:
    def __init__(self):
        self.model = Sequential([
            Dense(16, activation='relu', input_shape=(3,)),
            Dense(8, activation='relu'),
            Dense(1, activation='sigmoid')
        ])

        self.model.compile(
            optimizer='adam',
            loss='binary_crossentropy',
            metrics=['accuracy']
        )

    def train(self):
        X = np.array([
            [1, 0, 1],
            [1, 1, 0],
            [0, 1, 1],
            [1, 1, 1]
        ])

        y = np.array([1, 1, 0, 1])

        self.model.fit(X, y, epochs=10, verbose=0)

    def predict_interest(self, features):
        prediction = self.model.predict(np.array([features]), verbose=0)
        return float(prediction[0][0])
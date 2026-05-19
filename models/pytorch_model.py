import torch
import torch.nn as nn

class StudentIntentModel(nn.Module):
    def __init__(self):
        super(StudentIntentModel, self).__init__()

        self.fc1 = nn.Linear(10, 16)
        self.relu = nn.ReLU()
        self.fc2 = nn.Linear(16, 3)

    def forward(self, x):
        x = self.fc1(x)
        x = self.relu(x)
        x = self.fc2(x)
        return x

class PyTorchAgent:
    def __init__(self):
        self.model = StudentIntentModel()

    def classify_interest(self, user_input):
        user_input = user_input.lower()

        if "python" in user_input:
            return "Python"
        elif "ai" in user_input or "machine learning" in user_input:
            return "AI"
        elif "web" in user_input or "frontend" in user_input:
            return "Web Development"
        else:
            return "General"
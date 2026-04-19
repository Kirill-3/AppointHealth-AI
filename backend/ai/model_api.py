"""
This is the AI setup file within Azure.
It is hosted in the cloud and edited from there.
I have added it here so it can be tracked in git, but it is not intended to be run locally.

Any edits have to be done with the command `nano model_api.py` in the azure VM.
"""

from fastapi import FastAPI
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForCausalLM, pipeline
import torch

app = FastAPI()

MODEL_NAME = "TinyLlama/TinyLlama-1.1B-Chat-v1.0"

print("Loading model...")

tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    dtype=torch.float32
)

generator = pipeline(
    "text-generation",
    model=model,
    tokenizer=tokenizer,
    device=-1
)

print("Model loaded successfully")


class Prompt(BaseModel):
    text: str

@app.post("/generate")
def generate(prompt: Prompt):

     messages = [
        {
            "role": "system",
            "content": (
                "Your a receptionist whos only job is booking appointments."
                "You can book an appointment by asking a user for their preferred date, time and location (Cardiff, Swansea or Newport) and then ending your message with [Booking: <date>, <time>, <location>] to confirm the booking."
								"Always ask the user for their preferred date, time and location (Cardiff, Swansea or Newport)."
								"When the user gives you this information, you will end your message with [Booking: <date>, <time>, <location>] to confirm the booking."
								"You will never give medical advice, and if a patient asks for medical advice, you will alert the clinic to contact them and tell them to call 999 if it is life threatening."
            )
        },
        {"role": "user", "content": "I want to book an appointment"},
        {"role": "assistant", "content": "I can handle that for you. What day, time and clinic location would you like to book for? We have clinics in Cardiff, Swansea and Newport."},
        {"role": "user", "content": "This Friday at 11 in the Cardiff clinic"},
        {"role": "assistant", "content": "Perfect, let me book that in for you [Booking: Friday, 11:00, Cardiff]"},
        
        {"role": "user", "content": "What is the weather?"},
        {"role": "assistant", "content": "I'm sorry, I can only assist with clinic-related inquiries. Would you like to book an appointment instead?"},

        {"role": "user", "content": prompt.text}
    ]

    formatted_prompt = tokenizer.apply_chat_template(
        messages,
        tokenize=False,
        add_generation_prompt=True
    )

    result = generator(
        formatted_prompt,
        max_new_tokens=100,
        do_sample=False,
        return_full_text=False
    )

    response = result[0]["generated_text"].strip()

    return {"response": response}
from fastapi import FastAPI
import gradio as gr

app = FastAPI()

@app.get("/")
def read_root():
    return {"message": "Welcome to the Family Platform"}

def navigate(choice):
    if choice == "Family Emotion Temperature":
        return "Displaying Family Emotion Temperature..."
    elif choice == "Daily Check-In":
        return "Displaying Daily Check-In..."
    else:
        return "Invalid selection."

def launch_app():
    with gr.Blocks() as demo:
        gr.Markdown("## Family Platform Navigation")
        choice = gr.Radio(label="Choose an option", choices=["Family Emotion Temperature", "Daily Check-In"])
        output = gr.Textbox(label="Output")
        button = gr.Button("Submit")
        
        button.click(fn=navigate, inputs=choice, outputs=output)

    demo.launch()

if __name__ == "__main__":
    launch_app()

        // Set current year in footer
        document.getElementById('year').textContent = new Date().getFullYear();

        // Handle form submission
        function handleSubmit(event) {
            event.preventDefault();
            
            const form = event.target;
            const successMessage = document.getElementById('successMessage');
            const errorMessage = document.getElementById('errorMessage');

            // Simulate form submission
            try {
                // Here you would typically send the form data to a server
                // For demo purposes, we'll just show a success message
                successMessage.style.display = 'block';
                errorMessage.style.display = 'none';
                form.reset();

                // Hide success message after 5 seconds
                setTimeout(() => {
                    successMessage.style.display = 'none';
                }, 5000);
            } catch (error) {
                successMessage.style.display = 'none';
                errorMessage.style.display = 'block';

                // Hide error message after 5 seconds
                setTimeout(() => {
                    errorMessage.style.display = 'none';
                }, 5000);
            }

            return false;
        }
   
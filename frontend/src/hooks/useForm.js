/**
 * useForm Hook
 * Form state management with validation
 */

import { useState, useCallback } from 'react';
import { validateForm as validate } from '../utils/validators.js';

/**
 * useForm hook for form management
 * @param {Object} initialValues - Initial form values
 * @param {Object} validationSchema - Validation rules
 * @returns {Object} Form state and methods
 */
const useForm = (initialValues = {}, validationSchema = {}) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Handle input change
   * @param {Event|Object} e - Event or { name, value }
   */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target || e;

    setValues((prev) => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined
      }));
    }
  }, [errors]);

  /**
   * Handle input blur
   * @param {Event|string} e - Event or field name
   */
  const handleBlur = useCallback((e) => {
    const name = e.target ? e.target.name : e;

    setTouched((prev) => ({
      ...prev,
      [name]: true
    }));

    // Validate single field
    if (validationSchema[name]) {
      const result = validate({ [name]: values[name] }, { [name]: validationSchema[name] });
      if (!result.valid) {
        setErrors((prev) => ({
          ...prev,
          [name]: result.errors[name]
        }));
      }
    }
  }, [values, validationSchema]);

  /**
   * Validate form
   * @returns {boolean} - True if valid
   */
  const validateForm = useCallback(() => {
    const result = validate(values, validationSchema);

    setErrors(result.errors);

    return result.valid;
  }, [values, validationSchema]);

  /**
   * Handle form submission
   * @param {Function} onSubmit - Submit callback
   * @returns {Function} - Submit handler
   */
  const handleSubmit = useCallback((onSubmit) => {
    return async (e) => {
      if (e) e.preventDefault();

      setIsSubmitting(true);

      // Validate form
      const isValid = validateForm();

      if (!isValid) {
        setIsSubmitting(false);
        return;
      }

      try {
        await onSubmit(values);
      } catch (error) {
        console.error('Form submission error:', error);
      } finally {
        setIsSubmitting(false);
      }
    };
  }, [values, validateForm]);

  /**
   * Reset form
   */
  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  }, [initialValues]);

  /**
   * Set form values
   * @param {Object} newValues - New values
   */
  const setFormValues = useCallback((newValues) => {
    setValues(newValues);
  }, []);

  /**
   * Set form errors
   * @param {Object} newErrors - New errors
   */
  const setFormErrors = useCallback((newErrors) => {
    setErrors(newErrors);
  }, []);

  /**
   * Get field props
   * @param {string} name - Field name
   * @returns {Object} - Field props
   */
  const getFieldProps = useCallback((name) => {
    return {
      name,
      value: values[name] || '',
      onChange: handleChange,
      onBlur: handleBlur
    };
  }, [values, handleChange, handleBlur]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    validateForm,
    reset,
    setFormValues,
    setFormErrors,
    getFieldProps
  };
};

export default useForm;

